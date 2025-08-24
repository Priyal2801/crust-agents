import 'package:equatable/equatable.dart';
import '../../../domain/entity/icp_search_request.dart';

abstract class ICPSearchEvent extends Equatable {
  const ICPSearchEvent();

  @override
  List<Object?> get props => [];
}

class StartSearch extends ICPSearchEvent {
  final ICPSearchRequest request;

  const StartSearch(this.request);

  @override
  List<Object?> get props => [request];
}

class PollSearchStatus extends ICPSearchEvent {
  final String requestId;

  const PollSearchStatus(this.requestId);

  @override
  List<Object?> get props => [requestId];
}

class ResetSearch extends ICPSearchEvent {
  const ResetSearch();
}
