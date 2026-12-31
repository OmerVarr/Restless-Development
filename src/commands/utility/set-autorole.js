const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('set-autorole')
    .setDescription('Sunucuya katılan üyelere otomatik verilecek rolü ayarlar.')
    .setDescriptionLocalization('en-US', 'Sets the role automatically given to new members.')
    .addRoleOption(option =>
      option.setName('rol')
        .setNameLocalization('en-US', 'role')
        .setDescription('Yeni üyelere otomatik verilecek rol. Kaldırmak için boş bırakın.')
        .setDescriptionLocalization('en-US', 'Role to auto-assign. Leave empty to remove.')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.Administrator],

  async execute(interaction) {
    const role = interaction.options.getRole('rol');

    try {
      // Rolü kaldırmak istiyorsa
      if (!role) {
        await GuildConfig.findOneAndUpdate(
          { guildId: interaction.guild.id },
          { autoRoleId: null },
          { upsert: true, new: true }
        );
        return interaction.reply({
          content: '✅ Otomatik rol kaldırıldı. Artık yeni üyelere otomatik rol verilmeyecek.',
          ephemeral: true,
        });
      }

      // Bot'un o rolü verebilecek yetkisi var mı kontrol et
      const botMember = interaction.guild.members.me;
      if (role.position >= botMember.roles.highest.position) {
        return interaction.reply({
          content: `❌ **${role.name}** rolü botun rolünden daha yüksek. Bot bu rolü veremez.\nBotun rolünü bu rolün üzerine taşıyın.`,
          ephemeral: true,
        });
      }

      // @everyone rolü seçilmesin
      if (role.id === interaction.guild.id) {
        return interaction.reply({
          content: '❌ @everyone rolünü otomatik rol olarak ayarlayamazsınız.',
          ephemeral: true,
        });
      }

      await GuildConfig.findOneAndUpdate(
        { guildId: interaction.guild.id },
        { autoRoleId: role.id },
        { upsert: true, new: true }
      );

      await interaction.reply({
        content: `✅ Otomatik rol **${role.name}** olarak ayarlandı.\nArtık sunucuya katılan her üye bu rolü otomatik alacak.`,
        ephemeral: true,
      });
    } catch (error) {
      console.error('set-autorole error:', error);
      await interaction.reply({
        content: '❌ Otomatik rol ayarlanırken bir hata oluştu.',
        ephemeral: true,
      });
    }
  },
};
