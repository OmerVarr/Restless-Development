const mongoose = require('mongoose');

const GuildConfigSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  welcomeChannelId: { type: String, default: null },
  logCategoryId: { type: String, default: null },
  logChannelId: { type: String, default: null }, // legacy fallback for mesaj-log
  logRoleId: { type: String, default: null },
  autoRoleId: { type: String, default: null },
  modRoleId: { type: String, default: null },
  modRoleIds: { type: [String], default: [] },
  logs: {
    komutLog: { type: String, default: null },
    securityLog: { type: String, default: null },
    girisLog: { type: String, default: null },
    cikisLog: { type: String, default: null },
    supheliLog: { type: String, default: null },
    isimLog: { type: String, default: null },
    rolLog: { type: String, default: null },
    mesajLog: { type: String, default: null },
    sesLog: { type: String, default: null },
  },
});

module.exports = mongoose.model('GuildConfig', GuildConfigSchema);
