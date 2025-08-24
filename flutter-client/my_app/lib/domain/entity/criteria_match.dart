import 'package:equatable/equatable.dart';

class CriteriaMatch extends Equatable {
  final String name;
  final bool match;

  const CriteriaMatch({
    required this.name,
    required this.match,
  });

  @override
  List<Object?> get props => [name, match];

  @override
  String toString() => 'CriteriaMatch(name: $name, match: $match)';
}
