package com.nadc.tracker.repository;

import com.nadc.tracker.model.Task;
import com.nadc.tracker.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {

    @Query("SELECT t FROM Task t WHERE t.phase = :phase AND t.parent IS NULL " +
           "AND (:env IS NULL OR t.environments LIKE CONCAT('%', :env, '%')) " +
           "ORDER BY t.sortOrder ASC, t.id ASC")
    List<Task> findRootTasksByPhaseAndEnvironment(@Param("phase") int phase, @Param("env") String env);

    Optional<Task> findByTitleAndPhaseAndParentIsNull(String title, int phase);

    Optional<Task> findByTitleAndPhaseAndParent(String title, int phase, Task parent);

    List<Task> findByParentIsNull();

    long countByPhaseAndStatusNotIn(int phase, Collection<TaskStatus> statuses);

    void deleteAllByPhaseIn(Collection<Integer> phases);

    @Query("SELECT COALESCE(MAX(t.sortOrder), -1) FROM Task t WHERE t.phase = :phase AND t.parent IS NULL")
    int findMaxSortOrderForRootTasks(@Param("phase") int phase);

    @Query("SELECT COALESCE(MAX(t.sortOrder), -1) FROM Task t WHERE t.parent = :parent")
    int findMaxSortOrderForSubtasks(@Param("parent") Task parent);
}
