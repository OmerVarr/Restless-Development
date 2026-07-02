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

    await interaction.deferReply({ ephemeral: true });

    try {
      // Kanaldan mesajları çek
      const messages = await interaction.channel.messages.fetch({ limit: amount });

      // Discord API: bulkDelete yalnızca son 14 günün mesajlarını silebilir
      const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
      const deletable = messages.filter(m => m.createdTimestamp > twoWeeksAgo);
      const skipped = messages.size - deletable.size;

      if (deletable.size === 0) {
        return interaction.editReply({
          content: '⚠️ Seçilen mesajların tamamı 14 günden eski olduğu için Discord API kısıtlaması nedeniyle silinemez.',
        });
      }

      const deleted = await interaction.channel.bulkDelete(deletable, true);

      let reply = `✅ Başarıyla \`${deleted.size}\` mesaj silindi.`;
      if (skipped > 0) {
        reply += `\n⚠️ \`${skipped}\` mesaj 14 günden eski olduğu için atlandı (Discord API kısıtlaması).`;
      }

      await interaction.editReply({ content: reply });
    } catch (error) {
      console.error(error);
      await interaction.editReply({
        content: '❌ Mesajlar silinirken bir hata oluştu. Botun `Manage Messages` yetkisi olduğundan emin olun.',
      });
    }
  },
};
