import 'package:equatable/equatable.dart';
import 'lead.dart';

enum SearchState {
  creatingCriterias,
  searchingLeads,
  success,
  failure,
}

class SearchStatusResponse extends Equatable {
  final SearchState state;
  final List<String>? criterias;
  final List<Lead>? leads;
  final String? error;

  const SearchStatusResponse({
    required this.state,
    this.criterias,
    this.leads,
    this.error,
  });

  @override
  List<Object?> get props => [state, criterias, leads, error];

  @override
  String toString() =>
      'SearchStatusResponse(state: $state, criterias: ${criterias?.length}, leads: ${leads?.length})';
}
