import { getSupabase } from "@/lib/supabase";
import { proofMedia, proofPath } from "@/lib/proofMedia.mjs";

export async function submitMissionProof(missionId: string, file: File) {
  const format = proofMedia(file.type, file.size);
  if (!("extension" in format)) throw new Error(format.error);
  const sb = getSupabase();
  const { data: auth, error: loginError } = await sb.auth.getUser();
  if (loginError || !auth.user) throw new Error("Bitte melde dich erneut an.");
  const path = proofPath(auth.user.id, missionId, crypto.randomUUID(), format.extension);
  const bucket = sb.storage.from("mission-proofs");
  const upload = await bucket.upload(path, file, { contentType: file.type, upsert: false });
  if (upload.error) throw new Error(format.video ? "Video-Upload derzeit nicht möglich. Prüfe Format und Dateigröße oder nutze ein Foto." : "Foto-Upload fehlgeschlagen. Prüfe deine Verbindung und versuch es erneut.");

  // The legacy photo RPC and path remain unchanged; videos pass an extra bucket metadata check.
  const result = format.video
    ? await sb.rpc("bq_submit_mission_video", { p_mission_id: missionId, p_video_path: path })
    : await sb.rpc("submit_mission_proof", { p_mission_id: missionId, p_image_path: path });
  if (result.error) {
    // Cleanup only when the server definitely rejected it. A network timeout could arrive after saving.
    if (result.status >= 400 && result.status < 500) await bucket.remove([path]);
    throw new Error(format.video ? "Video konnte nicht eingereicht werden. Prüfe die Datei oder nutze vorerst ein Foto." : result.error.message);
  }
}
