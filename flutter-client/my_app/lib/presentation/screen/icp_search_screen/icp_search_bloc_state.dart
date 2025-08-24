import 'package:equatable/equatable.dart';
import '../../../domain/entity/lead.dart';
import '../../../domain/entity/search_status_response.dart';

abstract class ICPSearchState extends Equatable {
  const ICPSearchState();

  @override
  List<Object?> get props => [];
}

class ICPSearchInitial extends ICPSearchState {
  const ICPSearchInitial();
}

class ICPSearchLoading extends ICPSearchState {
  const ICPSearchLoading();
}

class ICPSearchInProgress extends ICPSearchState {
  final String requestId;
  final SearchState currentState;
  final List<String>? criterias;

  const ICPSearchInProgress({
    required this.requestId,
    required this.currentState,
    this.criterias,
  });

  @override
  List<Object?> get props => [requestId, currentState, criterias];
}

class ICPSearchSuccess extends ICPSearchState {
  final List<Lead> leads;
  final List<String> criterias;

  const ICPSearchSuccess({
    required this.leads,
    required this.criterias,
  });

  @override
  List<Object?> get props => [leads, criterias];
}

class ICPSearchError extends ICPSearchState {
  final String message;

  const ICPSearchError(this.message);

  @override
  List<Object?> get props => [message];
}
