import {NestFactory} from '@nestjs/core';
import {AppModule} from './app.module';
import {NestExpressApplication} from "@nestjs/platform-express";
import {ValidationPipe} from "@nestjs/common";
import {DocumentBuilder, SwaggerModule} from '@nestjs/swagger';
import {MicroserviceOptions, Transport} from "@nestjs/microservices";
import {SNAPSHOT_QUEUE_OPTIONS} from "@pixel-war/contracts";
import { connect } from 'amqplib';

export async function setupDlq() {
    const connection = await connect(process.env.RABBITMQ_URL);
    const channel = await connection.createChannel();

    await channel.assertExchange('snapshot.dlx', 'direct', { durable: true });
    await channel.assertQueue('snapshot.jobs.dlq', { durable: true });
    await channel.bindQueue('snapshot.jobs.dlq', 'snapshot.dlx', 'snapshot.dead');

    await channel.close();
    await connection.close();
}

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });
    app.setGlobalPrefix('api')

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
        }),
    );

    const config = new DocumentBuilder()
        .setTitle('Snapshot worker REST Service')
        .setDescription('Rest service for the Snapshot worker of the project')
        .setVersion('1.0')
        .addTag('Canvas')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    const port = process.env.PORT || 3001;

    app.connectMicroservice<MicroserviceOptions>({
        transport: Transport.RMQ,
        options: {
            urls: [process.env.RABBITMQ_URL],
            queue: 'snapshot.jobs',
            queueOptions: SNAPSHOT_QUEUE_OPTIONS,
            noAck: false,
            prefetchCount: 1,
        },
    });
    await setupDlq()

    await app.startAllMicroservices();
    await app.listen(port);

    console.log(`[Snapshot worker REST Server] Running at http://localhost:${port}`);
    console.log(`[Swagger Docs] Available at http://localhost:${port}/api/docs`);
}

bootstrap();
