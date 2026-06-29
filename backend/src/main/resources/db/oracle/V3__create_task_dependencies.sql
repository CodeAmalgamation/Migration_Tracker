-- Oracle 12c+ compatible
CREATE TABLE task_dependencies (
    task_id       NUMBER(19) NOT NULL,
    depends_on_id NUMBER(19) NOT NULL,
    CONSTRAINT pk_task_dependencies PRIMARY KEY (task_id, depends_on_id),
    CONSTRAINT fk_dep_task   FOREIGN KEY (task_id)       REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_dep_target FOREIGN KEY (depends_on_id) REFERENCES tasks(id) ON DELETE CASCADE
);
