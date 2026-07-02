const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Tüm kullanılabilir komutları listeler.')
    .setDescriptionLocalization('en-US', 'Lists all available commands.'),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('Restless Development - Yardım Menüsü')
      .setDescription('Botumuzda kullanabileceğiniz temel komutların listesi:')
      .setColor(0x0099FF)
      .addFields(
        { name: '🛠️ Moderasyon Komutları', value: '`/ban` - Bir kullanıcıyı yasaklar.\n`/kick` - Bir kullanıcıyı sunucudan atar.\n`/clear` - Belirtilen sayıda mesajı siler.\n`/warn` - Kullanıcıyı uyarır, uyarılarını listeler veya siler.' },
        { name: '⚙️ Yardımcı Komutlar', value: '`/ping` - Bot gecikmesini gösterir.\n`/help` - Bu yardım menüsünü gösterir.' }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
