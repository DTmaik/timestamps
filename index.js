"use strict";
// Timestamps: shows the time in front of every chat message.

const SKIP_CHANNELS = new Set([21, 25, 26]); // screen notices (party / raid notice): no time

exports.NetworkMod = function Timestamps(mod) {
	const cfg = mod.settings;
	const say = text => mod.command.message(`<font color="#FFFFFF">${text}</font>`);

	const X64 = (mod.majorPatchVersion || 0) >= 100;
	const V = X64 ? { chat: 4, whisper: 4 } : { chat: 2, whisper: 2 };

	// ---------- time ----------
	const two = n => String(n).padStart(2, "0");
	function stamp() {
		const d = new Date();
		return `${two(d.getHours())}:${two(d.getMinutes())}${cfg.seconds ? `:${two(d.getSeconds())}` : ""}`;
	}

	function addTime(e, channel, nameKey) {
		if (!cfg.enabled || !e[nameKey] || SKIP_CHANNELS.has(channel)) return;
		e.message = `<FONT color="${cfg.color}">[${stamp()}]</FONT> ${e.message}`;
		return true;
	}

	const LATE = { order: 100 };
	const author = X64 ? "name" : "authorName";
	mod.hook("S_CHAT", V.chat, LATE, e => addTime(e, e.channel, author));
	mod.hook("S_WHISPER", V.whisper, LATE, e => addTime(e, -1, author));
	mod.hook("S_PRIVATE_CHAT", 1, LATE, e => addTime(e, e.channel, "authorName"));

	// ---------- command ----------
	const onOff = v => (v ? "ON" : "OFF");
	mod.command.add(["ts", "timestamps"], (sub, arg) => {
		sub = (sub || "").toLowerCase();
		if (sub === "" || sub === "on" || sub === "off") {
			cfg.enabled = sub === "on" ? true : sub === "off" ? false : !cfg.enabled;
			mod.saveSettings();
			return say(`Timestamps: ${onOff(cfg.enabled)}`);
		}
		if (sub === "seconds" || sub === "sec") {
			cfg.seconds = !cfg.seconds; mod.saveSettings();
			return say(`Seconds: ${onOff(cfg.seconds)} (now ${stamp()})`);
		}
		if (sub === "color" || sub === "colour") {
			if (!/^#[0-9a-f]{6}$/i.test(arg || "")) return say(`ts color #RRGGBB (now ${cfg.color})`);
			cfg.color = arg; mod.saveSettings();
			return say(`Time color: <font color="${cfg.color}">${cfg.color}</font>`);
		}
		[
			`ts - on/off (${onOff(cfg.enabled)})`,
			`ts seconds - show seconds on/off (${onOff(cfg.seconds)})`,
			`ts color #RRGGBB - color of the time (now ${cfg.color})`
		].forEach(say);
	});

	this.destructor = () => { mod.command.remove(["ts", "timestamps"]); };
};
