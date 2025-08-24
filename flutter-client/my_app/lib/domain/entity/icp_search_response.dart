import 'package:equatable/equatable.dart';

class ICPSearchResponse extends Equatable {
  final String requestId;
  final String? error;

  const ICPSearchResponse({
    required this.requestId,
    this.error,
  });

  @override
  List<Object?> get props => [requestId, error];

  @override
  String toString() =>
      'ICPSearchResponse(requestId: $requestId, error: $error)';
}
