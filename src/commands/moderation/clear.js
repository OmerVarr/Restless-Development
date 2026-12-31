const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../../utils/logger');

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
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.ManageMessages],
  async execute(interaction) {
    const amount = interaction.options.getInteger('miktar');

    // Botun kanaldaki ManageMessages yetkisini kontrol et
    const botPerms = interaction.channel.permissionsFor(interaction.guild.members.me);
    if (!botPerms || !botPerms.has(PermissionFlagsBits.ManageMessages)) {
      return interaction.reply({
        content: '❌ Botun bu kanalda `Manage Messages` (Mesajları Yönet) yetkisi bulunmuyor.',
        ephemeral: true,
      });
    }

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

      const logEmbed = new EmbedBuilder()
        .setTitle('🧹 Toplu Mesaj Silindi (Clear)')
        .setColor(0xF1C40F)
        .addFields(
          { name: 'Yetkili', value: `${interaction.user} (\`${interaction.user.id}\`)`, inline: true },
          { name: 'Kanal', value: `${interaction.channel}`, inline: true },
          { name: 'Silinen Mesaj', value: `\`${deleted.size}\``, inline: true }
        )
        .setTimestamp();
      await sendLog(interaction.guild, 'securityLog', logEmbed);
    } catch (error) {
      console.error(error);
      await interaction.editReply({
        content: '❌ Mesajlar silinirken bir hata oluştu. Botun `Manage Messages` yetkisi olduğundan emin olun.',
      });
    }
  },
};
