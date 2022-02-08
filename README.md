# backup-retention

## Usage

````yaml
apiVersion: batch/v1beta1
kind: CronJob
metadata:
  name: backup-retention
spec:
  schedule: '0 * * * *'
  jobTemplate:
    spec:
      ttlSecondsAfterFinished: 120
      template:
        spec:
          restartPolicy: OnFailure
          containers:
          - name: backup-retention
            image: maxnowack/backup-retention
            imagePullPolicy: Always
            command:
            - backup-retention
            - "sftp://user:pass@host.com/"
````
