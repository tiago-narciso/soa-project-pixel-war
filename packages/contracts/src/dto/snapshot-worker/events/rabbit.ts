export const RABBIT_EVENTS = {
    REQUEST_SNAPSHOT: "snapshot.requested"
}

export const SNAPSHOT_QUEUE_OPTIONS = {
    durable: true,
    arguments: {
        'x-dead-letter-exchange': 'snapshot.dlx',
        'x-dead-letter-routing-key': 'snapshot.dead',
    },
};
