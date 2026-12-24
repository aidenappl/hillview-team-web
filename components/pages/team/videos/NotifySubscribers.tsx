import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { NotifyState, reqGetVideoNotify, reqNotifyVideo } from "../../../../services/api/video.service";
import { Video } from "../../../../types";
import Spinner from "../../../general/Spinner";

const sentText = (s: NotifyState) =>
	s.notification
		? `Sent to ${s.notification.recipients} subscriber${s.notification.recipients === 1 ? "" : "s"} on ${new Date(s.notification.sent_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`
		: "";

/**
 * Notify subscribers: an admin announces a public video to the newsletter,
 * once (hillviewCoreAPI /admin/video/{id}/notify). Rendered only for admins.
 */
const NotifySubscribers = ({ video, isPublic }: { video: Video; isPublic: boolean }) => {
	const [state, setState] = useState<NotifyState | null>(null);
	const [confirming, setConfirming] = useState(false);
	const [sending, setSending] = useState(false);

	useEffect(() => {
		let alive = true;
		reqGetVideoNotify(video.id).then((r) => {
			if (alive && r.success) setState(r.data);
		});
		return () => {
			alive = false;
		};
	}, [video.id]);

	const send = async () => {
		setSending(true);
		const r = await reqNotifyVideo(video.id);
		setSending(false);
		if (!r.success) {
			toast.error(r.error_message);
			const again = await reqGetVideoNotify(video.id);
			if (again.success) setState(again.data);
			setConfirming(false);
			return;
		}
		setState(r.data);
		setConfirming(false);
		toast.success(`Sending to ${r.data.subscribers} subscribers`);
	};

	if (!state) return null;
	const sent = !!state.notification;
	const help = sent ? sentText(state) : isPublic ? `Email this video to ${state.subscribers} newsletter subscribers. You can only do this once.` : "Only public videos can be sent to subscribers. Make it public and save first.";

	return (
		<div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
			<div className="min-w-0">
				<p className="text-sm font-medium text-slate-900">Newsletter</p>
				<p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{help}</p>
			</div>
			<button
				type="button"
				onClick={() => setConfirming(true)}
				disabled={sent || !isPublic}
				className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
			>
				{sent ? "Subscribers notified" : "Notify subscribers"}
			</button>

			{confirming && (
				<>
					<div className="fixed inset-0 z-50 bg-black/40" onClick={() => !sending && setConfirming(false)} aria-hidden="true" />
					<div
						className="fixed inset-x-4 top-1/2 z-60 mx-auto max-w-md -translate-y-1/2 rounded-2xl bg-white p-5 shadow-2xl"
						role="dialog"
						aria-modal="true"
						aria-label="Notify subscribers"
					>
						<h3 className="text-base font-semibold text-slate-900">Email {state.subscribers} subscribers?</h3>
						<img src={video.thumbnail} alt="" className="mt-4 aspect-video w-full rounded-lg bg-slate-100 object-cover" />
						<p className="mt-3 text-sm font-medium text-slate-900">{video.title}</p>
						<p className="mt-2 text-sm text-slate-500">
							Everyone on the newsletter gets this video with a Watch button. It can only be sent once. Some inboxes may get it tomorrow while our mail domain warms up.
						</p>
						<div className="mt-5 flex justify-end gap-2">
							<button
								type="button"
								onClick={() => setConfirming(false)}
								disabled={sending}
								className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
							>
								Cancel
							</button>
							<button
								type="button"
								onClick={send}
								disabled={sending}
								className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
							>
								{sending ? <Spinner style="light" size={16} /> : "Send"}
							</button>
						</div>
					</div>
				</>
			)}
		</div>
	);
};

export default NotifySubscribers;
