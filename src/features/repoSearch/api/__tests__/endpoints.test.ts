import { GithubEndpoints } from '../endpoints';

describe('GithubEndpoints', () => {
    it('constructs properly encoded search URL', () => {
        const url = GithubEndpoints.searchRepositories('react native', 30, 1);
        expect(url).toBe(
            'https://api.github.com/search/repositories?q=react%20native&per_page=30&page=1'
        );
    });
});
