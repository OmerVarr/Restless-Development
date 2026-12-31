const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: 'guildMemberUpdate',
  async execute(oldMember, newMember) {
    if (!newMember.guild || newMember.user.bot) return;

    // 1. Sunucu içi takma ad (nickname) değişikliği -> isim-log
    if (oldMember.nickname !== newMember.nickname) {
      const embed = new EmbedBuilder()
        .setTitle('🏷️ İsim Değiştirildi')
        .setColor(0x3498DB)
        .setThumbnail(newMember.user.displayAvatarURL({ dynamic: true }))
        .addFields(
          { name: 'Kullanıcı', value: `${newMember} (\`${newMember.id}\`)`, inline: false },
          { name: 'Eski İsim', value: oldMember.nickname || `*${oldMember.user.username} (Varsayılan)*`, inline: true },
          { name: 'Yeni İsim', value: newMember.nickname || `*${newMember.user.username} (Varsayılan)*`, inline: true }
        )
        .setTimestamp();

      await sendLog(newMember.guild, 'isimLog', embed);
    }

    // 2. Rol değişiklikleri -> rol-log
    const addedRoles = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));
    const removedRoles = oldMember.roles.cache.filter(r => !newMember.roles.cache.has(r.id));

    if (addedRoles.size > 0 || removedRoles.size > 0) {
      const embed = new EmbedBuilder()
        .setTitle('🎭 Rol Güncellemesi')
        .setColor(addedRoles.size > 0 ? 0x2ECC71 : 0xE67E22)
        .setThumbnail(newMember.user.displayAvatarURL({ dynamic: true }))
        .addFields({ name: 'Kullanıcı', value: `${newMember} (\`${newMember.id}\`)`, inline: false });

      if (addedRoles.size > 0) {
        embed.addFields({
          name: '➕ Verilen Roller',
          value: addedRoles.map(r => `${r}`).join(', '),
          inline: false,
        });
      }
      if (removedRoles.size > 0) {
        embed.addFields({
          name: '➖ Alınan Roller',
          value: removedRoles.map(r => `${r}`).join(', '),
          inline: false,
        });
      }

      embed.setTimestamp();
      await sendLog(newMember.guild, 'rolLog', embed);
    }
  },
};
