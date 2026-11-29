package it.ritmolab.app;

import android.content.Context;
import android.media.midi.MidiDevice;
import android.media.midi.MidiDeviceInfo;
import android.media.midi.MidiManager;
import android.media.midi.MidiOutputPort;
import android.media.midi.MidiReceiver;
import android.os.Handler;
import android.os.Looper;

import androidx.webkit.JavaScriptReplyProxy;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.Closeable;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

final class MidiInputBridge implements Closeable {
    private final MidiManager manager;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Map<Integer, Connection> connections = new HashMap<>();
    private JavaScriptReplyProxy page;
    private boolean started;

    private final MidiManager.DeviceCallback callback = new MidiManager.DeviceCallback() {
        @Override public void onDeviceAdded(MidiDeviceInfo info) { open(info); }
        @Override public void onDeviceRemoved(MidiDeviceInfo info) {
            Connection connection = connections.remove(info.getId());
            if (connection != null) connection.close();
            reportDevices();
        }
    };

    MidiInputBridge(Context context) {
        manager = context.getSystemService(MidiManager.class);
    }

    boolean isAvailable() { return manager != null; }

    void listen(JavaScriptReplyProxy reply) {
        page = reply;
        if (!started) {
            started = true;
            manager.registerDeviceCallback(callback, main);
            for (MidiDeviceInfo info : manager.getDevices()) open(info);
        }
        reportDevices();
    }

    private void open(MidiDeviceInfo info) {
        if (info.getOutputPortCount() == 0 || connections.containsKey(info.getId())) return;
        Connection connection = new Connection(info);
        connections.put(info.getId(), connection);
        manager.openDevice(info, device -> {
            if (device == null || connections.get(info.getId()) != connection) {
                closeQuietly(device);
                connections.remove(info.getId(), connection);
                return;
            }
            connection.device = device;
            for (int index = 0; index < info.getOutputPortCount(); index++) {
                MidiOutputPort port = device.openOutputPort(index);
                if (port == null) continue;
                String id = info.getId() + ":" + index;
                port.connect(new NoteReceiver(id));
                connection.ports.add(port);
                connection.ids.add(id);
            }
            reportDevices();
        }, main);
    }

    private void reportDevices() {
        if (page == null) return;
        JSONArray items = new JSONArray();
        for (Connection connection : connections.values()) {
            for (String id : connection.ids) {
                try {
                    items.put(new JSONObject().put("id", id)
                            .put("name", connection.info.getProperties().getString(MidiDeviceInfo.PROPERTY_NAME, "Tastiera MIDI"))
                            .put("manufacturer", connection.info.getProperties().getString(MidiDeviceInfo.PROPERTY_MANUFACTURER, "")));
                } catch (JSONException ignored) { /* Values are strings. */ }
            }
        }
        post("devices", items);
    }

    private void post(String type, JSONArray data) {
        if (page == null) return;
        try {
            page.postMessage(new JSONObject().put("type", type).put("data", data).toString());
        } catch (JSONException | IllegalStateException ignored) { /* The page may have closed. */ }
    }

    private final class NoteReceiver extends MidiReceiver {
        private final String id;
        private int status;
        private int remaining;
        private int note;
        private boolean sysex;

        NoteReceiver(String id) { this.id = id; }

        @Override public void onSend(byte[] bytes, int offset, int count, long timestamp) {
            for (int i = offset; i < offset + count; i++) {
                int value = bytes[i] & 0xff;
                if (value >= 0xf8) continue; // Real-time bytes can interrupt any MIDI message.
                if (value >= 0x80) {
                    sysex = value == 0xf0;
                    status = value < 0xf0 ? value : 0;
                    remaining = dataLength();
                } else if (!sysex && status != 0) {
                    if (remaining == 2) note = value;
                    if (--remaining != 0) continue;
                    int command = status & 0xf0;
                    if (command == 0x80 || command == 0x90) {
                        JSONArray data = new JSONArray().put(id).put(status).put(note).put(value);
                        main.post(() -> post("note", data));
                    }
                    remaining = dataLength();
                }
            }
        }

        private int dataLength() {
            int command = status & 0xf0;
            return command == 0xc0 || command == 0xd0 ? 1 : 2;
        }
    }

    private static final class Connection {
        final MidiDeviceInfo info;
        final List<MidiOutputPort> ports = new ArrayList<>();
        final List<String> ids = new ArrayList<>();
        MidiDevice device;

        Connection(MidiDeviceInfo info) { this.info = info; }

        void close() {
            for (MidiOutputPort port : ports) closeQuietly(port);
            closeQuietly(device);
        }
    }

    private static void closeQuietly(Closeable resource) {
        if (resource == null) return;
        try { resource.close(); } catch (IOException ignored) { /* Device already disconnected. */ }
    }

    @Override public void close() {
        if (started) manager.unregisterDeviceCallback(callback);
        for (Connection connection : connections.values()) connection.close();
        connections.clear();
        page = null;
        started = false;
    }
}
