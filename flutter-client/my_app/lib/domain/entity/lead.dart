import 'package:equatable/equatable.dart';
import 'criteria_match.dart';

class Lead extends Equatable {
  final String name;
  final String company;
  final String jobTitle;
  final String linkedInUrl;
  final List<CriteriaMatch> criterionList;
  final String description;

  const Lead({
    required this.name,
    required this.company,
    required this.jobTitle,
    required this.linkedInUrl,
    required this.criterionList,
    required this.description,
  });

  @override
  List<Object?> get props => [
        name,
        company,
        jobTitle,
        linkedInUrl,
        criterionList,
        description,
      ];

  @override
  String toString() =>
      'Lead(name: $name, company: $company, jobTitle: $jobTitle)';
}
