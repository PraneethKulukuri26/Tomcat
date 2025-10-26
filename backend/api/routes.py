def register_routes(app):
    # Register API blueprints
    from .controllers.diagnose_controller import bp as diagnose_bp

    app.register_blueprint(diagnose_bp)

    # whatsapp webhook
    from .controllers.whatsapp_controller import bp as whatsapp_bp
    app.register_blueprint(whatsapp_bp)

    from .controllers import diagnose_controller

    from .controllers.reminder_controller import bp as reminder_bp
    app.register_blueprint(reminder_bp)

    app.add_url_rule("/ingest", endpoint="legacy_ingest", view_func=diagnose_controller.ingest_route, methods=["POST"])
    app.add_url_rule("/diagnose", endpoint="legacy_diagnose", view_func=diagnose_controller.diagnose, methods=["POST"])
