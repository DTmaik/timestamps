"use strict";

const DefaultSettings = {
	enabled: true,
	seconds: false,    // 21:34:05 instead of 21:34
	color: "#A0A0A0"   // color of the time
};

// keeps saved values of known options, adds new ones, drops unknown ones
module.exports = function MigrateSettings(from_ver, to_ver, settings) {
	settings = settings || {};
	const out = {};
	for (const [key, def] of Object.entries(DefaultSettings)) {
		const saved = settings[key];
		out[key] = saved !== undefined && typeof saved === typeof def ? saved : def;
	}
	return out;
};
