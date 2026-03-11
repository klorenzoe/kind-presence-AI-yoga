import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export interface PresignUrlOptions {
  bucket?: string
  key: string
  expiresIn?: number // in seconds, default 3600 (1 hour)
}

export class S3Services {
  private readonly s3: S3Client

  constructor() {
    const region = process.env.AWS_REGION
    // Let the SDK use the default credential provider chain
    // This automatically handles temporary credentials (including session token)
    // from Lambda IAM roles, environment variables, or instance profiles
    this.s3 = new S3Client({ region })
  }

  presignUrl = async (options: PresignUrlOptions): Promise<string> => {
    const { bucket, key, expiresIn = 3600 } = options

    if (!bucket) {
      throw new Error('Bucket and key are required to presign URL')
    }

    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key
    })

    const signedUrl = await getSignedUrl(this.s3, command, {
      expiresIn,
      signableHeaders: new Set(['host']) // Only sign the host header
    })

    return signedUrl
  }
}
