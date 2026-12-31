const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage) {
    if (!oldMessage.guild || (oldMessage.author && oldMessage.author.bot)) return;
    if (oldMessage.content === newMessage.content) return;

    const embed = new EmbedBuilder()
      .setTitle('📝 Mesaj Düzenlendi / Message Edited')
      .setColor(0xF1C40F)
      .addFields(
        { name: 'Yazar', value: `${oldMessage.author ? `${oldMessage.author} (\`${oldMessage.author.id}\`)` : 'Bilinmeyen Kullanıcı'}`, inline: true },
        { name: 'Kanal', value: `${oldMessage.channel}`, inline: true },
        { name: 'Eski Mesaj', value: oldMessage.content ? oldMessage.content.slice(0, 1024) : '*Boş veya görsel*' },
        { name: 'Yeni Mesaj', value: newMessage.content ? newMessage.content.slice(0, 1024) : '*Boş veya görsel*' }
      )
      .setTimestamp();

    await sendLog(oldMessage.guild, 'mesajLog', embed);
  },
};
