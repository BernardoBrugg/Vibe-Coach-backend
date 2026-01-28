# Firebase Module

This module handles the initialization of the Firebase Admin SDK and exports the Firestore instance for use in other modules.

## Features

- **Global Module**: The `FirebaseModule` is `@Global()`, meaning you don't need to import it in every module that needs it.
- **Dependency Injection**: It provides the `FIRESTORE` token, which injects the `admin.firestore.Firestore` instance.

## Setup

This module requires the following environment variables (or Google Application Default Credentials setup):

- `FIREBASE_PROJECT_ID`: The ID of your Firebase project.
- `GOOGLE_APPLICATION_CREDENTIALS`: (Optional) Path to your service account key file. If running on Google Cloud (or with `gcloud auth application-default login`), this acts automatically.

## Usage

To use Firestore in a service:

```typescript
import { Injectable, Inject } from '@nestjs/common';
import { Firestore } from 'firebase-admin/firestore';

@Injectable()
export class YourService {
  constructor(@Inject('FIRESTORE') private firestore: Firestore) {}

  async doSomething() {
    const snapshot = await this.firestore.collection('users').get();
    // ...
  }
}
```
