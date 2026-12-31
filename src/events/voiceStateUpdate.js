const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(oldState, newState) {
    const member = newState.member || oldState.member;
    if (!member || member.user.bot) return;

    const oldChannel = oldState.channel;
    const newChannel = newState.channel;

    // Kanal değişmediyse (mute/deafen vb.) yoksay
    if (oldChannel?.id === newChannel?.id) return;

    let embed;

    if (!oldChannel && newChannel) {
      embed = new EmbedBuilder()
        .setTitle('🔊 Ses Kanalına Katıldı')
        .setColor(0x2ECC71)
        .addFields(
          { name: 'Kullanıcı', value: `${member} (\`${member.id}\`)`, inline: true },
          { name: 'Kanal', value: `${newChannel}`, inline: true }
        )
        .setTimestamp();
    } else if (oldChannel && !newChannel) {
      embed = new EmbedBuilder()
        .setTitle('🔇 Ses Kanalından Ayrıldı')
        .setColor(0xE74C3C)
        .addFields(
          { name: 'Kullanıcı', value: `${member} (\`${member.id}\`)`, inline: true },
          { name: 'Kanal', value: `${oldChannel}`, inline: true }
        )
        .setTimestamp();
    } else {
      embed = new EmbedBuilder()
        .setTitle('🔁 Ses Kanalı Değiştirdi')
        .setColor(0xF1C40F)
        .addFields(
          { name: 'Kullanıcı', value: `${member} (\`${member.id}\`)`, inline: false },
          { name: 'Önceki Kanal', value: `${oldChannel}`, inline: true },
          { name: 'Yeni Kanal', value: `${newChannel}`, inline: true }
        )
        .setTimestamp();
    }

    await sendLog(member.guild, 'sesLog', embed);
  },
};
