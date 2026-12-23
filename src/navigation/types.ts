import { Repository } from 'src/features/repoSearch/api/github.schema';

export type RootStackParamList = {
    Search: undefined;
    RepoDetails: { repo: Repository };
};
