// Make.com API Service
interface MakeScenario {
    name: string;
    blueprint: any;
}

interface MakeAPIResponse {
    scenario?: {
        id: number;
        name: string;
        teamId?: number;
    };
    error?: string;
}

class MakeAPIClient {
    private baseUrl: string;
    private makeBaseUrl: string;

    constructor() {
        // Use Vite proxy in development
        this.baseUrl = '/api/make';
        this.makeBaseUrl = process.env.MAKE_BASE_URL || 'https://us1.make.com/api/v2';
    }

    private getHeaders() {
        return {
            'Content-Type': 'application/json'
        };
    }

    async createScenario(name: string, blueprint: any): Promise<MakeAPIResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/scenarios`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify({
                    name,
                    blueprint
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                return {
                    error: errorData.message || `HTTP ${response.status}: ${response.statusText}`
                };
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error creating scenario:', error);
            return {
                error: error instanceof Error ? error.message : 'Unknown error creating scenario'
            };
        }
    }

    async listScenarios(): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}/scenarios`, {
                method: 'GET',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error listing scenarios:', error);
            return { error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }

    async getScenario(scenarioId: number): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}/scenarios/${scenarioId}`, {
                method: 'GET',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error getting scenario:', error);
            return { error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }

    getScenarioUrl(scenarioId: number): string {
        // Extract region from base URL (e.g., "us1" from "https://us1.make.com/api/v2")
        const match = this.makeBaseUrl.match(/https:\/\/([^.]+)\.make\.com/);
        const region = match ? match[1] : 'us1';
        return `https://${region}.make.com/scenario/${scenarioId}/edit`;
    }
}

export const makeClient = new MakeAPIClient();

export const createMakeScenario = async (name: string, blueprint: any): Promise<MakeAPIResponse> => {
    return makeClient.createScenario(name, blueprint);
};

export const getMakeScenarioUrl = (scenarioId: number): string => {
    return makeClient.getScenarioUrl(scenarioId);
};
