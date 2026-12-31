const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member) {
    try {
      const joinedField = member.joinedTimestamp
        ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`
        : 'Bilinmiyor';

      // --- Yetkililere Özel: cikis-log ---
      const leaveLogEmbed = new EmbedBuilder()
        .setTitle('📤 Üye Ayrıldı')
        .setDescription(`**${member.user.tag}** sunucudan ayrıldı.`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setColor(0xE74C3C)
        .addFields(
          { name: 'Kullanıcı', value: `${member.user.tag} (\`${member.id}\`)`, inline: true },
          { name: 'Kalan Üye Sayısı', value: `\`${member.guild.memberCount}\``, inline: true },
          { name: 'Sunucuya Katılma', value: joinedField, inline: false }
        )
        .setTimestamp();

      await sendLog(member.guild, 'cikisLog', leaveLogEmbed);

      // --- İsteğe Bağlı: Herkese Açık Veda Kanalı ---
      const config = await GuildConfig.findOne({ guildId: member.guild.id });
      if (config?.welcomeChannelId) {
        const channel = member.guild.channels.cache.get(config.welcomeChannelId);
        if (channel) {
          const publicEmbed = new EmbedBuilder()
            .setTitle('📤 Görüşmek Üzere! / Goodbye!')
            .setDescription(`**${member.user.tag}** sunucudan ayrıldı. Kalan üye sayımız: **${member.guild.memberCount}** 😢`)
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .setColor(0xE74C3C)
            .addFields(
              { name: 'Kullanıcı ID', value: `${member.id}`, inline: true },
              { name: 'Sunucuya Katılma Tarihi', value: joinedField, inline: true }
            )
            .setTimestamp();

          await channel.send({ embeds: [publicEmbed] });
        }
      }
    } catch (error) {
      console.error('Error in guildMemberRemove event:', error);
    }
  },
};
