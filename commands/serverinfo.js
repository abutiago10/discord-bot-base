const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "serverinfo",
    description: "Get information about the server.",

    async execute({interaction, client, message}) {
        const guild = interaction?.guild || message?.guild;

        if(!guild) return (interaction || message).reply("This command can only be used in a server.");

        const owner = await guild.fetchOwner();

        const embed = new EmbedBuilder()
            .setColor("#372e2e") //change the coolor later, random for now
            .setTitle(`${guild.name} server info`)
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .addFields(
                { name: "Server Name", value: guild.name, inline: true },
                { name: "Server ID", value: guild.id, inline: true },
                { name: "Owner", value: `${owner.user.tag} (${owner.id})`, inline: true },
                { name: "Member Count", value: `${guild.memberCount}`, inline: true },
                { name: "Creation Date", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: true },
                { name: "Boost Tier", value: `${guild.premiumTier}`, inline: true },
                { name: "Boost Count", value: `${guild.premiumSubscriptionCount}`, inline: true },
                { name: "Verification Level", value: `${guild.verificationLevel}`, inline: true },
                { name: "Region", value: `${guild.preferredLocale}`, inline: true },
                { name: "Roles Count", value: `${guild.roles.cache.size}`, inline: true },
                { name: "Channels Count", value: `${guild.channels.cache.size}`, inline: true },
                { name: "Emojis Count", value: `${guild.emojis.cache.size}`, inline: true },
            )
            .setFooter({ text: `Requested by ${interaction ? interaction.user.tag : message.author.tag}`, iconURL: interaction ? interaction.user.displayAvatarURL({ dynamic: true }) : message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp();

        if(interaction) {
            return interaction.reply({ embeds: [embed] });
        } else {
            return message.channel.send({ embeds: [embed] });
        }
    }
}