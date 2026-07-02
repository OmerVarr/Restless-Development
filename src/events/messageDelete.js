const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');

module.exports = {
  name: 'messageDelete',
  async execute(message) {
    if (!message.guild || (message.author && message.author.bot)) return;

    try {
      const config = await GuildConfig.findOne({ guildId: message.guild.id });
      if (!config || !config.logChannelId) return;

      const channel = message.guild.channels.cache.get(config.logChannelId);
      if (!channel) return;

      const embed = new EmbedBuilder()
        .setTitle('🗑️ Mesaj Silindi / Message Deleted')
        .setColor(0xE74C3C)
        .addFields(
          { name: 'Yazar', value: `${message.author ? message.author : 'Bilinmeyen Kullanıcı'}`, inline: true },
          { name: 'Kanal', value: `${message.channel}`, inline: true },
          { name: 'İçerik', value: message.content || '*Görsel, embed veya dosya paylaşımı olabilir.*' }
        )
        .setTimestamp();

      await channel.send({ embeds: [embed] });
    } catch (error) {
      console.error('Error in messageDelete event:', error);
    }
  },
};
