const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('yetkili-rol')
    .setDescription('Moderasyon komutlarını kullanabilecek özel yetkili rolünü ayarlar veya kaldırır.')
    .setDescriptionLocalization('en-US', 'Sets or removes the custom moderator role allowed to use moderation commands.')
    .addRoleOption(option =>
      option.setName('rol')
        .setNameLocalization('en-US', 'role')
        .setDescription('Yetki verilecek rol. Kaldırmak için boş bırakın.')
        .setDescriptionLocalization('en-US', 'Role to grant bot access. Leave empty to remove.')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.Administrator],
  async execute(interaction) {
    const role = interaction.options.getRole('rol');

    try {
      if (!role) {
        await GuildConfig.findOneAndUpdate(
          { guildId: interaction.guild.id },
          { modRoleId: null },
          { upsert: true, new: true }
        );
        return interaction.reply({
          content: '✅ Özel yetkili rolü kaldırıldı. Komutlar artık yalnızca standart Discord yetkilerine göre çalışacak.',
          ephemeral: true,
        });
      }

      if (role.id === interaction.guild.id) {
        return interaction.reply({
          content: '❌ `@everyone` rolünü yetkili rol olarak ayarlayamazsınız.',
          ephemeral: true,
        });
      }

      await GuildConfig.findOneAndUpdate(
        { guildId: interaction.guild.id },
        { modRoleId: role.id },
        { upsert: true, new: true }
      );

      await interaction.reply({
        content: `✅ Özel yetkili rolü ${role} olarak ayarlandı.\nBu role sahip üyeler moderasyon komutlarını (\`/ban\`, \`/kick\`, \`/timeout\`, \`/clear\`, \`/ban-list\`, \`/unban\`, \`/ping\`, \`/help\`) kullanabilir.`,
        ephemeral: true,
      });
    } catch (error) {
      console.error('set-modrole error:', error);
      await interaction.reply({
        content: '❌ Yetkili rol ayarlanırken bir hata oluştu.',
        ephemeral: true,
      });
    }
  },
};
