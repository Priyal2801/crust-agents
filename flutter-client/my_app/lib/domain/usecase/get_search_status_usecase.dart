import '../entity/search_status_response.dart';
import '../repository/icp_repository.dart';

class GetSearchStatusUseCase {
  final ICPRepository repository;

  GetSearchStatusUseCase(this.repository);

  Future<SearchStatusResponse> call(String requestId) async {
    if (requestId.isEmpty) {
      throw ArgumentError('Request ID cannot be empty');
    }

    return await repository.getSearchStatus(requestId);
  }
}
