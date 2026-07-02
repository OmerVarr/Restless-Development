const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');

module.exports = {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage) {
    if (!oldMessage.guild || (oldMessage.author && oldMessage.author.bot)) return;
    if (oldMessage.content === newMessage.content) return;

    try {
      const config = await GuildConfig.findOne({ guildId: oldMessage.guild.id });
      if (!config || !config.logChannelId) return;

      const channel = oldMessage.guild.channels.cache.get(config.logChannelId);
      if (!channel) return;

      const embed = new EmbedBuilder()
        .setTitle('📝 Mesaj Düzenlendi / Message Edited')
        .setColor(0xF1C40F)
        .addFields(
          { name: 'Yazar', value: `${oldMessage.author ? oldMessage.author : 'Bilinmeyen Kullanıcı'}`, inline: true },
          { name: 'Kanal', value: `${oldMessage.channel}`, inline: true },
          { name: 'Eski Mesaj', value: oldMessage.content || '*Boş veya görsel*' },
          { name: 'Yeni Mesaj', value: newMessage.content || '*Boş veya görsel*' }
        )
        .setTimestamp();

      await channel.send({ embeds: [embed] });
    } catch (error) {
      console.error('Error in messageUpdate event:', error);
    }
  },
};
