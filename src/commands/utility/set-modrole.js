const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rol-yetki')
    .setDescription('Botun moderasyon komutlarını kullanabilecek rolleri yönetir.')
    .setDescriptionLocalization('en-US', 'Manages roles allowed to use moderation commands.')
    .addSubcommand(sub =>
      sub.setName('ekle')
        .setNameLocalization('en-US', 'add')
        .setDescription('Bir role bot komutlarını kullanma yetkisi verir.')
        .setDescriptionLocalization('en-US', 'Grants bot command access to a role.')
        .addRoleOption(opt =>
          opt.setName('rol')
            .setNameLocalization('en-US', 'role')
            .setDescription('Yetki verilecek rol.')
            .setDescriptionLocalization('en-US', 'The role to grant access.')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('kaldır')
        .setNameLocalization('en-US', 'remove')
        .setDescription('Bir rolden bot komutlarını kullanma yetkisini alır.')
        .setDescriptionLocalization('en-US', 'Revokes bot command access from a role.')
        .addRoleOption(opt =>
          opt.setName('rol')
            .setNameLocalization('en-US', 'role')
            .setDescription('Yetkisi alınacak rol.')
            .setDescriptionLocalization('en-US', 'The role to revoke access from.')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('liste')
        .setNameLocalization('en-US', 'list')
        .setDescription('Yetkili rolleri listeler.')
        .setDescriptionLocalization('en-US', 'Lists authorized roles.'))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.Administrator],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    try {
      if (sub === 'ekle') {
        const role = interaction.options.getRole('rol');
        if (role.id === guildId) {
          return interaction.reply({
            content: '❌ `@everyone` rolüne bot yetkisi veremezsiniz.',
            ephemeral: true,
          });
        }

        await GuildConfig.findOneAndUpdate(
          { guildId },
          { $addToSet: { modRoleIds: role.id } },
          { upsert: true, new: true }
        );

        return interaction.reply({
          content: `✅ ${role} rolüne moderasyon komutlarını kullanma yetkisi **verildi**.`,
          ephemeral: true,
        });
      }

      if (sub === 'kaldır') {
        const role = interaction.options.getRole('rol');

        await GuildConfig.findOneAndUpdate(
          { guildId },
          { $pull: { modRoleIds: role.id }, ...(role.id ? {} : {}) },
          { new: true }
        );

        return interaction.reply({
          content: `✅ ${role} rolünün moderasyon komutlarını kullanma yetkisi **kaldırıldı**.`,
          ephemeral: true,
        });
      }

      if (sub === 'liste') {
        const config = await GuildConfig.findOne({ guildId });
        const roleIds = config?.modRoleIds || [];

        if (roleIds.length === 0) {
          return interaction.reply({
            content: 'ℹ️ Şu anda eklenmiş özel bir yetkili rolü yok. Komutlar yalnızca standart Discord izinlerine göre çalışıyor.',
            ephemeral: true,
          });
        }

        const embed = new EmbedBuilder()
          .setTitle('🛡️ Yetkili Roller')
          .setDescription(roleIds.map((id, i) => `**${i + 1}.** <@&${id}> (\`${id}\`)`).join('\n'))
          .setColor(0x3498DB)
          .setTimestamp();

        return interaction.reply({ embeds: [embed], ephemeral: true });
      }
    } catch (error) {
      console.error('rol-yetki error:', error);
      await interaction.reply({
        content: '❌ Rol yetkisi güncellenirken bir hata oluştu.',
        ephemeral: true,
      });
    }
  },
};
