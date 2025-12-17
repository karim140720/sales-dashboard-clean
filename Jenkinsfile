pipeline {
    agent any

    environment {
        GIT_CREDENTIALS = 'github-cred'  // GitHub credentials ID in Jenkins
        DOCKER_TAG = "${ENVIRONMENT_NAME}-${BUILD_NUMBER}"  // Use environment name as Docker tag
        DOCKER_IMAGE = "emartech.azurecr.io/backend/api-image"  // Base image name
        ACR_REGISTRY = "emartech.azurecr.io"  // ACR registry name
        ACR_CREDENTIALS = 'acr-cred'  /// ACR credentials ID in Jenkins
        TARGET_SERVER = '20.203.102.110'  // Azure VM IP address
        TARGET_USER = 'azureuser'  // SSH username for the Azure VM
        K8S_NAMESPACE = 'sales-thv'  // Kubernetes namespace
        MANIFESTS_PATH = "/home/azureuser/sales-thv/sales-thv-deployment.yaml"  // Path to Kubernetes manifests
        SERVICE_PATH = "/home/azureuser/sales-thv/sales-thv-ingress.yaml"  // Path to Kubernetes manifests
        SSL_DOMAIN = 'sales-thv.com'  // The domain to check SSL for
        ENVIRONMENT_NAME = 'sales-thv'  // Set environment name
        SSH_KEY = credentials('ssh-key')  // SSH key credential for Azure VM access
    }

    stages {
        stage('Clone Repository') {
            steps {
                git branch: 'main', credentialsId: "${GIT_CREDENTIALS}", url: 'https://github.com/horizonsventure/sales.thv.git'
            }
        }

        stage('Login to ACR') {
            steps {
                withCredentials([usernamePassword(credentialsId: "${ACR_CREDENTIALS}", usernameVariable: 'ACR_USER', passwordVariable: 'ACR_PASS')]) {
                    sh 'sudo docker login ${ACR_REGISTRY} -u ${ACR_USER} -p ${ACR_PASS}'
                }
            }
        }

        stage('Build and Push Docker Image') {
            steps {
                sh '''
                sudo docker build -t ${DOCKER_IMAGE}:${DOCKER_TAG} . --no-cache
                sudo docker build -t ${DOCKER_IMAGE}:sales-thv-latest . --no-cache
                sudo docker push ${DOCKER_IMAGE}:${DOCKER_TAG}
                sudo docker push ${DOCKER_IMAGE}:sales-thv-latest
                '''
            }
        }

        stage('Create Namespace and ACR Secret') {
            steps {
                withCredentials([usernamePassword(credentialsId: "${ACR_CREDENTIALS}", usernameVariable: 'ACR_USER', passwordVariable: 'ACR_PASS')]) {
                    sh '''
                        # SSH into Azure VM
                        ssh -i $SSH_KEY ${TARGET_USER}@${TARGET_SERVER} <<EOF

                            # Check if the namespace exists, create if missing
                            kubectl get namespace ${K8S_NAMESPACE} || kubectl create namespace ${K8S_NAMESPACE}

                            # Check if the ACR secret already exists, create it if missing
                            kubectl get secret acr-secret --namespace=${K8S_NAMESPACE} || kubectl create secret docker-registry acr-secret \
                                --docker-server=${ACR_REGISTRY} \
                                --docker-username=${ACR_USER} \
                                --docker-password="${ACR_PASS}" \
                                --namespace=${K8S_NAMESPACE}

EOF
                    '''
                }
            }
        }

        stage('Deploy to Azure VM and Update Kubernetes Deployment') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: 'ssh-key', keyFileVariable: 'SSH_KEY')]) {
                    sh '''
                        # Add the target server's SSH key to known_hosts
                        ssh-keyscan -H ${TARGET_SERVER} >> ~/.ssh/known_hosts

                        # SSH into Azure VM
                        ssh -i $SSH_KEY ${TARGET_USER}@${TARGET_SERVER} <<EOF


                            # Check if deployment exists, delete it using -f
                            kubectl get deployment sales-thv --namespace=${K8S_NAMESPACE} || echo "Deployment does not exist"

                            # Apply Kubernetes manifests (Deployments, Services, etc.)
                            kubectl apply -f ${MANIFESTS_PATH} --namespace=${K8S_NAMESPACE}
                            kubectl apply -f ${SERVICE_PATH} --namespace=${K8S_NAMESPACE}

                            # Update Kubernetes deployment with new image
                            kubectl set image deployment/sales-thv sales-thv=${DOCKER_IMAGE}:${DOCKER_TAG} --namespace=${K8S_NAMESPACE}

                            # Restart deployment using rolling update
                            kubectl rollout restart deployment/sales-thv -n ${K8S_NAMESPACE}
EOF
                    '''
                }
            }
        }
    }
}
