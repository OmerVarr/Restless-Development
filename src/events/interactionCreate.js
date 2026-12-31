const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    console.log(`[CMD] Received command: /${interaction.commandName} from ${interaction.user.tag}`);
    const command = client.commands.get(interaction.commandName);
    if (!command) {
      console.error(`[CMD] No command matching ${interaction.commandName} was found in client.commands.`);
      console.error(`[CMD] Available commands: ${[...client.commands.keys()].join(', ')}`);
      return;
    }

    // Sunucu dışı (DM) kullanım koruması
    if (!interaction.inGuild()) {
      return interaction.reply({
        content: '❌ Bu bot komutları yalnızca bir Discord sunucusu içinde kullanılabilir.',
        ephemeral: true,
      });
    }

    // Merkezi yetki kontrolü (runtime)
    const requiredPerms =
      command.requiredPermissions ??
      (command.data.default_member_permissions
        ? BigInt(command.data.default_member_permissions)
        : null);

    if (requiredPerms !== null) {
      let hasAccess = interaction.memberPermissions?.has(requiredPerms) ?? false;

      // Yönetici olmayan moderasyon/sistem komutları için özel yetkili rolü (modRoleId) kontrolü
      const isAdminOnly = Array.isArray(requiredPerms)
        ? requiredPerms.includes(PermissionFlagsBits.Administrator)
        : requiredPerms === PermissionFlagsBits.Administrator;

      if (!hasAccess && !isAdminOnly) {
        const config = await GuildConfig.findOne({ guildId: interaction.guild.id }).catch(() => null);
        const allowedRoles = config?.modRoleIds || [];
        if (config?.modRoleId && !allowedRoles.includes(config.modRoleId)) {
          allowedRoles.push(config.modRoleId);
        }
        if (allowedRoles.some(roleId => interaction.member?.roles?.cache?.has(roleId))) {
          hasAccess = true;
        }
      }

      if (!hasAccess) {
        // Yetkisiz komut denemesini security-log kanalına kaydet
        const securityEmbed = new EmbedBuilder()
          .setTitle('🚫 Yetkisiz Komut Denemesi')
          .setColor(0xE74C3C)
          .addFields(
            { name: 'Kullanıcı', value: `${interaction.user} (\`${interaction.user.id}\`)`, inline: true },
            { name: 'Komut', value: `\`/${interaction.commandName}\``, inline: true },
            { name: 'Kanal', value: `${interaction.channel}`, inline: true }
          )
          .setTimestamp();

        sendLog(interaction.guild, 'securityLog', securityEmbed);

        return interaction.reply({
          content: '⛔ Bu komutu kullanmak için gerekli yetkiye sahip değilsiniz.',
          ephemeral: true,
        });
      }
    }

    // Başarılı yetki geçişini komut-log kanalına kaydet
    const optionSummary = interaction.options.data
      .map(opt => `\`${opt.name}\`: ${opt.value ?? opt.user?.tag ?? opt.channel?.name ?? opt.role?.name ?? '-'}`)
      .join(', ');

    const cmdEmbed = new EmbedBuilder()
      .setTitle('⌨️ Komut Kullanıldı')
      .setColor(0x5865F2)
      .addFields(
        { name: 'Yetkili', value: `${interaction.user} (\`${interaction.user.id}\`)`, inline: true },
        { name: 'Komut', value: `\`/${interaction.commandName}\``, inline: true },
        { name: 'Kanal', value: `${interaction.channel}`, inline: true }
      )
      .setTimestamp();

    if (optionSummary) {
      cmdEmbed.addFields({ name: 'Parametreler', value: optionSummary.slice(0, 1024), inline: false });
    }

    sendLog(interaction.guild, 'komutLog', cmdEmbed);

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(`[CMD] Error executing ${interaction.commandName}:`);
      console.error(error);
      try {
        const reply = { content: '❌ Bu komut çalıştırılırken bir hata oluştu!', ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply);
        } else {
          await interaction.reply(reply);
        }
      } catch (replyError) {
        console.error('[CMD] Failed to send error reply:', replyError);
      }
    }
  },
};
