import 'package:go_router/go_router.dart';
import '../../presentation/screen/home_screen/home_screen.dart';
import '../../presentation/screen/icp_search_screen/icp_search_screen.dart';

class AppRouter {
  static const String home = '/';
  static const String icpSearch = '/icp-search';

  static final GoRouter router = GoRouter(
    initialLocation: home,
    routes: [
      GoRoute(
        path: home,
        builder: (context, state) => const HomeScreen(),
      ),
      GoRoute(
        path: icpSearch,
        builder: (context, state) => const ICPSearchScreen(),
      ),
    ],
  );
}
