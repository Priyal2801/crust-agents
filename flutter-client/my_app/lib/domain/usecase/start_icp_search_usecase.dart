import '../entity/icp_search_request.dart';
import '../entity/icp_search_response.dart';
import '../repository/icp_repository.dart';

class StartICPSearchUseCase {
  final ICPRepository repository;

  StartICPSearchUseCase(this.repository);

  Future<ICPSearchResponse> call(ICPSearchRequest request) async {
    if (request.searchText.length < 10) {
      throw ArgumentError('Search text must be at least 10 characters long');
    }

    return await repository.startICPSearch(request);
  }
}
