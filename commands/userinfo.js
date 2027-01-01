module.exports = {
    name: "userinfo",
    description: "Get information about a user",
    options: [
        {
            name: "user",
            description: "The user to get information about",
            type: 6, // USER
            required: false,
        }
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const user = isSlash
            ? interaction.options.getUser('user') || interaction.user
            : message.mentions.users.first() || client.users.cache.get(args[0]) || message.author;

        const member = isSlash
            ? interaction.guild.members.cache.get(user.id)
            : message.guild.members.cache.get(user.id);

        const userInfo = {
            username: user.username,
            discriminator: user.discriminator,
            id: user.id,
            bot: user.bot,
            createdAt: user.createdAt,
            joinedAt: member ? member.joinedAt : null,
            roles: member ? member.roles.cache.map(role => role.name).join(', ') : null,
        };

        const embed = {
            color: 0x0099ff, //sky blue i think
            title: `${user.username}#${user.discriminator}`,
            thumbnail: {
                url: user.displayAvatarURL({ dynamic: true })
            },
            fields: [
                { name: 'User ID', value: userInfo.id, inline: true },
                { name: 'Bot', value: userInfo.bot ? 'Yes' : 'No', inline: true },
                { name: 'Account Created', value: userInfo.createdAt.toDateString(), inline: true },
                { name: 'Joined Server', value: userInfo.joinedAt ? userInfo.joinedAt.toDateString() : 'N/A', inline: true },
                { name: 'Roles', value: userInfo.roles || 'N/A', inline: false },
            ],
            timestamp: new Date(),
            footer: {
                text: 'User Info', //remove if nott needed
            },
        };

        return (message || interaction).reply({ embeds: [embed] });
    }
}