import { timingSafeEqual } from 'node:crypto'
import { FastifyRequest, FastifyReply } from "fastify"

// Compare in constant time so response timing does not reveal how much of the
// API key a guess got right. timingSafeEqual throws on unequal lengths, so a
// length mismatch is rejected up front.
function secretsMatch(provided: string | undefined, expected: string | undefined): boolean {
    if (provided === undefined || expected === undefined) return false
    const a = Buffer.from(provided)
    const b = Buffer.from(expected)
    return a.length === b.length && timingSafeEqual(a, b)
}

async function validateBearerToken(request: FastifyRequest, reply: FastifyReply) {
    const secret = request.headers.authorization.split(' ')[1]
    if (!secretsMatch(secret, process.env.API_KEY)) {
        reply.send({ message: 'Unauthorized, please provide a valid secret.', statusCode: 401 })
    }
}

export { validateBearerToken }
