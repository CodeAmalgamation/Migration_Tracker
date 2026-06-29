CREATE TABLE task_dependencies (
    task_id       BIGINT NOT NULL,
    depends_on_id BIGINT NOT NULL,
    CONSTRAINT pk_task_dependencies PRIMARY KEY (task_id, depends_on_id),
    CONSTRAINT fk_dep_task   FOREIGN KEY (task_id)       REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_dep_target FOREIGN KEY (depends_on_id) REFERENCES tasks(id) ON DELETE CASCADE
);
