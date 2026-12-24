import { FetchAPI } from "../http/requestHandler";
import { Video, VideoInput, VideoChanges, VideoQueryParams } from "../../types";

export const reqGetVideos = (params: VideoQueryParams) =>
    FetchAPI<Video[]>({ method: "GET", url: "/core/v1.1/admin/videos", params }, { auth: true });

export const reqCreateVideo = (data: VideoInput) =>
    FetchAPI<Video>({ method: "POST", url: "/core/v1.1/admin/video", data }, { auth: true });

export const reqUpdateVideo = (id: number, changes: VideoChanges) =>
    FetchAPI<Video>({ method: "PUT", url: `/core/v1.1/admin/video/${id}`, data: { id, changes } }, { auth: true });

/** A newsletter upload alert: who announced the video, when, to how many (hillviewCoreAPI). */
export type NewsletterNotification = { kind: "video" | "playlist"; target_id: number; sent_by: number; sent_at: string; recipients: number };
export type NotifyState = { notification: NewsletterNotification | null; subscribers: number; public?: boolean };

/** Whether the video was announced to the newsletter, and how many subscribers there are (admins). */
export const reqGetVideoNotify = (id: number) =>
    FetchAPI<NotifyState>({ method: "GET", url: `/core/v1.1/admin/video/${id}/notify` }, { auth: true });

/** Announce a public video to every newsletter subscriber, once (admins). The API sends in the background. */
export const reqNotifyVideo = (id: number) =>
    FetchAPI<NotifyState>({ method: "POST", url: `/core/v1.1/admin/video/${id}/notify` }, { auth: true });
