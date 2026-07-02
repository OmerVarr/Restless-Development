const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member) {
    try {
      const config = await GuildConfig.findOne({ guildId: member.guild.id });
      if (!config || !config.welcomeChannelId) return;

      const channel = member.guild.channels.cache.get(config.welcomeChannelId);
      if (!channel) return;

      const embed = new EmbedBuilder()
        .setTitle('📤 Görüşmek Üzere! / Goodbye!')
        .setDescription(`**${member.user.tag}** sunucudan ayrıldı. Kalan üye sayımız: **${member.guild.memberCount}** 😢`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setColor(0xE74C3C)
        .addFields(
          { name: 'Kullanıcı ID', value: `${member.id}`, inline: true },
          { name: 'Sunucuya Katılma Tarihi', value: member.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'Bilinmiyor', inline: true }
        )
        .setTimestamp();

      await channel.send({ embeds: [embed] });
    } catch (error) {
      console.error('Error in guildMemberRemove event:', error);
    }
  },
};
