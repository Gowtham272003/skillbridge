import { Client } from "@stomp/stompjs";
import api from "./axios";

let client = null;
const messageListeners = new Set();
const presenceListeners = new Set();

export function connectSocket() {
  if (client) return;
  const token = localStorage.getItem("token");
  if (!token) return;

  // http://localhost:8081/api  ->  ws://localhost:8081/ws
  const url = api.defaults.baseURL.replace(/^http/, "ws").replace(/\/api$/, "/ws");

  client = new Client({
    brokerURL: url,
    connectHeaders: { Authorization: `Bearer ${token}` },
    reconnectDelay: 5000,
    onConnect: () => {
      client.subscribe("/user/queue/messages", (frame) => {
        const msg = JSON.parse(frame.body);
        messageListeners.forEach((fn) => fn(msg));
      });
      client.subscribe("/topic/presence", (frame) => {
        const ev = JSON.parse(frame.body);
        presenceListeners.forEach((fn) => fn(ev));
      });
    },
  });
  client.activate();
}

export function disconnectSocket() {
  if (client) {
    client.deactivate();
    client = null;
  }
}

export function onMessage(fn) {
  messageListeners.add(fn);
  return () => {
    messageListeners.delete(fn);
  };
}

export function onPresence(fn) {
  presenceListeners.add(fn);
  return () => {
    presenceListeners.delete(fn);
  };
}