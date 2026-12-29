import { defineHandler } from "nitro";
import { EventStream } from "nitro/h3";
import { requireProfile } from "../../../utils/currentUser";
import { subscribe } from "../../../utils/events";

export default defineHandler(async (event) => {
  const { profile } = await requireProfile(event);

  const stream = new EventStream(event);

  const unsubscribe = subscribe(profile.id, (name, data) => {
    void stream.push({ event: name, data });
  });

  const heartbeat = setInterval(() => {
    void stream.pushComment("keep-alive");
  }, 25000);

  stream.onClosed(() => {
    clearInterval(heartbeat);
    unsubscribe();
  });

  return stream;
});
