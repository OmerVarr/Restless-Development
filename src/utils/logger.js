const GuildConfig = require('../models/GuildConfig');

const LOG_CHANNELS = [
  { key: 'komutLog', name: '🔧・komut-log' },
  { key: 'securityLog', name: '🔧・security-log' },
  { key: 'girisLog', name: '🔧・giris-log' },
  { key: 'cikisLog', name: '🔧・cikis-log' },
  { key: 'supheliLog', name: '🔧・supheli-log' },
  { key: 'isimLog', name: '🔧・isim-log' },
  { key: 'rolLog', name: '🔧・rol-log' },
  { key: 'mesajLog', name: '🔧・mesaj-log' },
  { key: 'sesLog', name: '🔧・ses-log' },
];

async function sendLog(guild, logKey, embed) {
  if (!guild) return;
  try {
    const config = await GuildConfig.findOne({ guildId: guild.id });
    if (!config) return;

    const channelId =
      config.logs?.[logKey] ||
      (logKey === 'mesajLog' ? config.logChannelId : null);
    if (!channelId) return;

    const channel =
      guild.channels.cache.get(channelId) ||
      (await guild.channels.fetch(channelId).catch(() => null));
    if (!channel || !channel.isTextBased()) return;

    await channel.send({ embeds: [embed] });
  } catch (error) {
    console.error(`[LOG] Failed to send log (${logKey}) in guild ${guild.id}:`, error);
  }
}

module.exports = { LOG_CHANNELS, sendLog };
