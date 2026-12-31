"use strict";

const t = require("../src/languages").text;

function resolveTarget(args, event) {
	if (args[0] && /^\d+$/.test(args[0])) return { id: String(args[0]), reason: args.slice(1).join(" ") };
	if (event.messageReply && event.messageReply.senderID)
		return { id: String(event.messageReply.senderID), reason: args.join(" ") };
	return { id: null, reason: null };
}

module.exports = {
	config: {
		name: "block",
		aliases: ["unblock", "ban", "unban"],
		author: "Neoaz 🐊",
		category: "admin",
		cooldown: 2,
		role: 2,
		noPrefix: true,
		description: { en: "Block or unblock a user from using the bot (ban / unban work too)" },
		usage: { en: "{p}block [userID] [reason] | {p}unblock [userID]" }
	},

	onStart: async function ({ message, args, event, config, commandName, invokedAs, usersData }) {
		const lang = config.language;
		const { id, reason } = resolveTarget(args, event);
		if (!id)
			return message.reply("❌ User er ID dao, nahole tar message e reply kore likho 😅");

		usersData.ensure(id, { userID: id });

		// Branch on the alias the user typed: commandName is always "block", so an
		// `unblock`/`unban` invocation must be recognised via invokedAs or it would re-block.
		if (["unblock", "unban"].includes(String(invokedAs || commandName).toLowerCase())) {
			usersData.update(id, { banned: { status: false, reason: null, date: null } });
			return message.reply(t(lang, "unbanSuccess", id));
		}

		usersData.update(id, { banned: { status: true, reason: reason || "—", date: Date.now() } });
		return message.reply(t(lang, "banSuccess", id, reason || "—"));
	}
};
