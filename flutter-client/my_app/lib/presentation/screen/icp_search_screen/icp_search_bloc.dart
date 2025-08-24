import 'dart:async';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../../domain/entity/search_status_response.dart';
import '../../../domain/usecase/get_search_status_usecase.dart';
import '../../../domain/usecase/start_icp_search_usecase.dart';
import 'icp_search_bloc_event.dart';
import 'icp_search_bloc_state.dart';

class ICPSearchBloc extends Bloc<ICPSearchEvent, ICPSearchState> {
  final StartICPSearchUseCase startICPSearchUseCase;
  final GetSearchStatusUseCase getSearchStatusUseCase;
  Timer? _pollingTimer;

  ICPSearchBloc({
    required this.startICPSearchUseCase,
    required this.getSearchStatusUseCase,
  }) : super(const ICPSearchInitial()) {
    on<StartSearch>(_onStartSearch);
    on<PollSearchStatus>(_onPollSearchStatus);
    on<ResetSearch>(_onResetSearch);
  }

  Future<void> _onStartSearch(
    StartSearch event,
    Emitter<ICPSearchState> emit,
  ) async {
    try {
      emit(const ICPSearchLoading());

      final response = await startICPSearchUseCase(event.request);

      if (response.error != null) {
        emit(ICPSearchError(response.error!));
        return;
      }

      emit(ICPSearchInProgress(
        requestId: response.requestId,
        currentState: SearchState.creatingCriterias,
      ));

      // Start polling for status updates
      _startPolling(response.requestId);
    } catch (e) {
      emit(ICPSearchError('Failed to start search: ${e.toString()}'));
    }
  }

  Future<void> _onPollSearchStatus(
    PollSearchStatus event,
    Emitter<ICPSearchState> emit,
  ) async {
    try {
      final statusResponse = await getSearchStatusUseCase(event.requestId);

      switch (statusResponse.state) {
        case SearchState.creatingCriterias:
          emit(ICPSearchInProgress(
            requestId: event.requestId,
            currentState: SearchState.creatingCriterias,
          ));
          break;
        case SearchState.searchingLeads:
          emit(ICPSearchInProgress(
            requestId: event.requestId,
            currentState: SearchState.searchingLeads,
            criterias: statusResponse.criterias,
          ));
          break;
        case SearchState.success:
          _stopPolling();
          emit(ICPSearchSuccess(
            leads: statusResponse.leads ?? [],
            criterias: statusResponse.criterias ?? [],
          ));
          break;
        case SearchState.failure:
          _stopPolling();
          emit(ICPSearchError(statusResponse.error ?? 'Search failed'));
          break;
      }
    } catch (e) {
      _stopPolling();
      emit(ICPSearchError('Failed to get search status: ${e.toString()}'));
    }
  }

  void _onResetSearch(
    ResetSearch event,
    Emitter<ICPSearchState> emit,
  ) {
    _stopPolling();
    emit(const ICPSearchInitial());
  }

  void _startPolling(String requestId) {
    _stopPolling(); // Ensure no existing timer
    _pollingTimer = Timer.periodic(
      const Duration(seconds: 2),
      (timer) {
        add(PollSearchStatus(requestId));
      },
    );
  }

  void _stopPolling() {
    _pollingTimer?.cancel();
    _pollingTimer = null;
  }

  @override
  Future<void> close() {
    _stopPolling();
    return super.close();
  }
}
