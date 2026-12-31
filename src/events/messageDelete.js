const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: 'messageDelete',
  async execute(message) {
    if (!message.guild || (message.author && message.author.bot)) return;

    const embed = new EmbedBuilder()
      .setTitle('🗑️ Mesaj Silindi / Message Deleted')
      .setColor(0xE74C3C)
      .addFields(
        { name: 'Yazar', value: `${message.author ? `${message.author} (\`${message.author.id}\`)` : 'Bilinmeyen Kullanıcı'}`, inline: true },
        { name: 'Kanal', value: `${message.channel}`, inline: true },
        { name: 'İçerik', value: message.content ? message.content.slice(0, 1024) : '*Görsel, embed veya dosya paylaşımı olabilir.*' }
      )
      .setTimestamp();

    await sendLog(message.guild, 'mesajLog', embed);
  },
};
