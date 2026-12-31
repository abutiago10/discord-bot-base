module.exports = {
    name: 'ping',
    description: 'Ping!',
    async execute({interaction, client, args, message}) {
        const ping = await client.ws.ping;

        const replyMessage = `pong the ping is ${ping}ms.`;

        return (message || interaction).reply(replyMessage);
    },
}