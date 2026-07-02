const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Belirtilen miktarda mesajı temizler.')
    .setDescriptionLocalization('en-US', 'Clears a specified amount of messages.')
    .addIntegerOption(option => 
      option.setName('miktar')
        .setNameLocalization('en-US', 'amount')
        .setDescription('Silinecek mesaj sayısı (1-100).')
        .setDescriptionLocalization('en-US', 'Number of messages to delete (1-100).')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  async execute(interaction) {
    const amount = interaction.options.getInteger('miktar');

    try {
      const deleted = await interaction.channel.bulkDelete(amount, true);
      await interaction.reply({ content: `✅ Başarıyla \`${deleted.size}\` mesaj silindi.`, ephemeral: true });
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Mesajlar silinirken bir hata oluştu. 14 günden eski mesajlar toplu olarak silinemez.', ephemeral: true });
    }
  },
};
